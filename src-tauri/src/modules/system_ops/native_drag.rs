//! macOS 전용 파일 drag-out 소스
//!
//! tauri-plugin-drag는 드롭 대상이 거부하면(operation 0) 아무 일도 하지 않고,
//! 드래그 중 다른 앱 위에 머물러도 그 앱을 올리지 않는다. 이 모듈은 같은 세션 구성을
//! 쓰되 두 가지를 보탠다.
//! - 다른 앱 창 위에 잠시 머물면 그 앱을 전면으로 올린다.
//! - 드롭이 거부됐을 때 대상이 분명하면(다른 앱 창, 또는 Dock 위에서 드래그 중 전면이 바뀐 앱)
//!   그 앱으로 파일을 연다.
//! 작업 마스크는 Copy만 유지한다. Generic/Move를 넣으면 Finder가 같은 볼륨에서 이동으로 처리해
//! 원본이 사라질 수 있다.
//! Windows·Linux는 프런트엔드가 계속 tauri-plugin-drag를 쓴다.

use serde::Serialize;
use tauri::ipc::Channel;

#[derive(Serialize, Clone)]
pub struct NativeDragCursor {
    x: i32,
    y: i32,
}

/// tauri-plugin-drag의 CallbackResult와 같은 모양 (트레이의 드롭 후 처리 재사용)
#[derive(Serialize, Clone)]
pub struct NativeDragEvent {
    result: &'static str,
    #[serde(rename = "cursorPos")]
    cursor_pos: NativeDragCursor,
}

#[tauri::command]
pub async fn start_native_file_drag(
    app: tauri::AppHandle,
    window: tauri::WebviewWindow,
    paths: Vec<String>,
    image: String,
    on_event: Channel<NativeDragEvent>,
) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        use base64::Engine;
        if paths.is_empty() {
            return Err("드래그할 파일이 없습니다".into());
        }
        let encoded = image
            .strip_prefix("data:image/png;base64,")
            .ok_or_else(|| "드래그 이미지는 PNG data URL이어야 합니다".to_string())?;
        let image_bytes = base64::engine::general_purpose::STANDARD
            .decode(encoded)
            .map_err(|e| format!("드래그 이미지 디코딩 실패: {}", e))?;
        let ns_window = window
            .ns_window()
            .map_err(|e| format!("창 핸들 조회 실패: {}", e))? as usize;

        let (tx, rx) = std::sync::mpsc::channel();
        app.run_on_main_thread(move || {
            let result = unsafe { macos::begin_session(ns_window, paths, &image_bytes, on_event) };
            let _ = tx.send(result);
        })
        .map_err(|e| format!("드래그 디스패치 실패: {}", e))?;
        rx.recv().map_err(|e| format!("드래그 시작 결과 수신 실패: {}", e))?
    }
    #[cfg(not(target_os = "macos"))]
    {
        let _ = (app, window, paths, image, on_event);
        Err("start_native_file_drag는 macOS 전용입니다".into())
    }
}

#[cfg(target_os = "macos")]
mod macos {
    use super::{NativeDragCursor, NativeDragEvent};
    use crate::modules::system_ops::app_activation::macos::{activate_pid, target_at_point, PointTarget};
    use objc::declare::ClassDecl;
    use objc::runtime::{Class, Object, Sel, NO};
    use objc::{class, msg_send, sel, sel_impl, Encode, Encoding};
    use std::collections::HashSet;
    use std::ffi::{c_void, CStr, CString};
    use std::os::raw::c_char;
    use std::time::{Duration, Instant};
    use tauri::ipc::Channel;

    type Id = *mut Object;

    #[repr(C)]
    #[derive(Clone, Copy)]
    struct NSPoint {
        x: f64,
        y: f64,
    }
    #[repr(C)]
    #[derive(Clone, Copy)]
    struct NSSize {
        width: f64,
        height: f64,
    }
    #[repr(C)]
    #[derive(Clone, Copy)]
    struct NSRect {
        origin: NSPoint,
        size: NSSize,
    }

    unsafe impl Encode for NSPoint {
        fn encode() -> Encoding {
            unsafe { Encoding::from_str("{CGPoint=dd}") }
        }
    }

    #[link(name = "CoreGraphics", kind = "framework")]
    extern "C" {
        fn CGMainDisplayID() -> u32;
        fn CGDisplayBounds(display: u32) -> NSRect;
        fn CGEventSourceKeyState(state_id: i32, key: u16) -> bool;
    }

    #[link(name = "ApplicationServices", kind = "framework")]
    extern "C" {
        fn AXIsProcessTrusted() -> bool;
        fn AXUIElementCreateSystemWide() -> *mut c_void;
        fn AXUIElementCopyElementAtPosition(app: *mut c_void, x: f32, y: f32, element: *mut *mut c_void) -> i32;
        fn AXUIElementCopyAttributeValue(element: *mut c_void, attribute: *const c_void, value: *mut *mut c_void) -> i32;
    }

    #[link(name = "CoreFoundation", kind = "framework")]
    extern "C" {
        fn CFRelease(cf: *const c_void);
    }

    // 플러그인이 등록하는 DragRsSource와 겹치지 않는 이름 (겹치면 우리 메서드 없는 클래스를 받게 됨)
    const SOURCE_CLASS: &str = "QuickFolderNativeDragSource";
    const STATE_IVAR: &str = "qf_drag_state";
    // 같은 앱 창 위에 이만큼 머물면 전면으로 올린다
    const HOVER_ACTIVATE_AFTER: Duration = Duration::from_millis(550);
    // 창 목록 조회(CGWindowList)는 비싸므로 이동 이벤트마다 하지 않는다
    const PROBE_INTERVAL: Duration = Duration::from_millis(90);
    const NS_DRAG_OPERATION_COPY: u64 = 1;
    const NS_EVENT_TYPE_LEFT_MOUSE_DRAGGED: u64 = 6;
    const NS_EVENT_TYPE_KEY_DOWN: u64 = 10;
    const KVK_ESCAPE: u16 = 0x35;
    const FINDER_BUNDLE_ID: &str = "com.apple.finder";

    struct DragState {
        paths: Vec<String>,
        on_event: Channel<NativeDragEvent>,
        own_pid: i32,
        start_front_pid: Option<i32>,
        hover_pid: Option<i32>,
        hover_since: Instant,
        last_probe: Option<Instant>,
        /// 창 위 hover로 이 세션이 직접 올린 앱
        activated: HashSet<i32>,
    }

    unsafe fn ns_string(s: &str) -> Id {
        let c = CString::new(s).unwrap_or_default();
        msg_send![class!(NSString), stringWithUTF8String: c.as_ptr()]
    }

    unsafe fn rust_string(ns: Id) -> Option<String> {
        if ns.is_null() {
            return None;
        }
        let utf8: *const c_char = msg_send![ns, UTF8String];
        if utf8.is_null() {
            return None;
        }
        Some(CStr::from_ptr(utf8).to_string_lossy().into_owned())
    }

    /// AppKit 화면 좌표(좌하단 원점) → CG 글로벌 좌표(좌상단 원점)
    unsafe fn to_global_top_left(p: NSPoint) -> (f64, f64) {
        let main = CGDisplayBounds(CGMainDisplayID());
        (p.x, main.size.height - p.y)
    }

    unsafe fn frontmost_pid() -> Option<i32> {
        let ws: Id = msg_send![class!(NSWorkspace), sharedWorkspace];
        let app: Id = msg_send![ws, frontmostApplication];
        if app.is_null() {
            return None;
        }
        let pid: i32 = msg_send![app, processIdentifier];
        Some(pid)
    }

    /// PID의 앱 번들 경로. Finder는 창 드롭을 스스로 처리하므로 열기 대상에서 뺀다.
    unsafe fn app_bundle_path(pid: i32) -> Option<String> {
        let app: Id = msg_send![class!(NSRunningApplication), runningApplicationWithProcessIdentifier: pid];
        if app.is_null() {
            return None;
        }
        let bundle_id: Id = msg_send![app, bundleIdentifier];
        if rust_string(bundle_id).as_deref() == Some(FINDER_BUNDLE_ID) {
            return None;
        }
        let url: Id = msg_send![app, bundleURL];
        if url.is_null() {
            return None;
        }
        let path: Id = msg_send![url, path];
        rust_string(path).filter(|p| p.ends_with(".app"))
    }

    /// 손쉬운 사용 권한이 이미 있을 때만 Dock 아이템의 앱 경로를 읽는다 (권한 요청 창은 띄우지 않음)
    unsafe fn dock_item_app_path(x: f64, y: f64) -> Option<String> {
        if !AXIsProcessTrusted() {
            return None;
        }
        let system = AXUIElementCreateSystemWide();
        if system.is_null() {
            return None;
        }
        let mut element: *mut c_void = std::ptr::null_mut();
        let err = AXUIElementCopyElementAtPosition(system, x as f32, y as f32, &mut element);
        CFRelease(system);
        if err != 0 || element.is_null() {
            return None;
        }
        let mut value: *mut c_void = std::ptr::null_mut();
        let attr = ns_string("AXURL");
        let err = AXUIElementCopyAttributeValue(element, attr as *const c_void, &mut value);
        CFRelease(element);
        if err != 0 || value.is_null() {
            return None;
        }
        // CFURL ↔ NSURL toll-free 브리지
        let path: Id = msg_send![value as Id, path];
        let result = rust_string(path).filter(|p| p.ends_with(".app") && !p.ends_with("/Finder.app"));
        CFRelease(value);
        result
    }

    fn open_with_app(app_path: &str, paths: &[String]) -> bool {
        match std::process::Command::new("/usr/bin/open")
            .arg("-a")
            .arg(app_path)
            .args(paths)
            .spawn()
        {
            Ok(_) => true,
            Err(e) => {
                log::warn!("드래그 대체 열기 실패 ({}): {}", app_path, e);
                false
            }
        }
    }

    unsafe fn state_of(this: &Object) -> *mut DragState {
        *this.get_ivar::<*mut c_void>(STATE_IVAR) as *mut DragState
    }

    extern "C" fn operation_mask(_this: &Object, _: Sel, session: Id, _context: u64) -> u64 {
        unsafe {
            let _: () = msg_send![session, setAnimatesToStartingPositionsOnCancelOrFail: NO];
        }
        NS_DRAG_OPERATION_COPY
    }

    extern "C" fn moved_to_point(this: &Object, _: Sel, _session: Id, point: NSPoint) {
        unsafe {
            let state = state_of(this);
            if state.is_null() {
                return;
            }
            let state = &mut *state;
            let now = Instant::now();
            if state.last_probe.map_or(false, |t| now.duration_since(t) < PROBE_INTERVAL) {
                return;
            }
            state.last_probe = Some(now);

            let pid = match target_at_point(Some(to_global_top_left(point))) {
                PointTarget::Other(pid) => Some(pid),
                _ => None,
            };
            if pid != state.hover_pid {
                state.hover_pid = pid;
                state.hover_since = now;
                return;
            }
            if let Some(pid) = pid {
                // 머문 시간은 대상이 바뀌면 초기화되므로 A→B→A로 돌아와도 다시 올린다
                if now.duration_since(state.hover_since) >= HOVER_ACTIVATE_AFTER && frontmost_pid() != Some(pid) {
                    state.activated.insert(pid);
                    activate_pid(pid);
                }
            }
        }
    }

    extern "C" fn ended_at_point(this: &Object, _: Sel, _session: Id, point: NSPoint, operation: u64) {
        unsafe {
            let ptr = state_of(this);
            if ptr.is_null() {
                return;
            }
            (*(this as *const Object as *mut Object)).set_ivar::<*mut c_void>(STATE_IVAR, std::ptr::null_mut());
            let state = Box::from_raw(ptr);

            let (gx, gy) = to_global_top_left(point);
            let target = target_at_point(Some((gx, gy)));
            let current: Id = msg_send![class!(NSApplication), sharedApplication];
            let current_event: Id = msg_send![current, currentEvent];
            let event_type: u64 = if current_event.is_null() { u64::MAX } else { msg_send![current_event, type] };
            let escape_cancel = event_type == NS_EVENT_TYPE_KEY_DOWN || CGEventSourceKeyState(0, KVK_ESCAPE);
            let end_front_pid = frontmost_pid();

            let mut opened = false;
            if operation == 0 && !escape_cancel {
                let app_path = match target {
                    PointTarget::Other(pid) => app_bundle_path(pid),
                    // Dock 아이콘 위 대기(스프링 로딩)로 전면이 바뀐 앱이 사용자가 고른 대상이다.
                    // 창 위 hover로 우리가 올린 앱은 제외한다 (휴지통·빈칸 드롭이 엉뚱한 앱에서 열리지 않게)
                    PointTarget::Dock => dock_item_app_path(gx, gy).or_else(|| {
                        end_front_pid
                            .filter(|pid| {
                                *pid != state.own_pid
                                    && Some(*pid) != state.start_front_pid
                                    && !state.activated.contains(pid)
                            })
                            .and_then(|pid| app_bundle_path(pid))
                    }),
                    PointTarget::Own | PointTarget::Nothing => None,
                };
                if let Some(app_path) = app_path {
                    opened = open_with_app(&app_path, &state.paths);
                    log::info!("드래그 드롭 대체 열기: {} ({}개 파일)", app_path, state.paths.len());
                }
            }

            log::info!(
                "네이티브 드래그 종료: operation={} event_type={} escape={} target={:?} front_start={:?} front_end={:?} opened={}",
                operation, event_type, escape_cancel, target, state.start_front_pid, end_front_pid, opened
            );

            let _ = state.on_event.send(NativeDragEvent {
                result: if operation != 0 || opened { "Dropped" } else { "Cancel" },
                cursor_pos: NativeDragCursor { x: gx as i32, y: gy as i32 },
            });
        }
    }

    fn source_class() -> &'static Class {
        if let Some(cls) = Class::get(SOURCE_CLASS) {
            return cls;
        }
        let mut decl = ClassDecl::new(SOURCE_CLASS, class!(NSObject)).expect("드래그 소스 클래스 등록 실패");
        decl.add_ivar::<*mut c_void>(STATE_IVAR);
        unsafe {
            decl.add_method(
                sel!(draggingSession:sourceOperationMaskForDraggingContext:),
                operation_mask as extern "C" fn(&Object, Sel, Id, u64) -> u64,
            );
            decl.add_method(
                sel!(draggingSession:movedToPoint:),
                moved_to_point as extern "C" fn(&Object, Sel, Id, NSPoint),
            );
            decl.add_method(
                sel!(draggingSession:endedAtPoint:operation:),
                ended_at_point as extern "C" fn(&Object, Sel, Id, NSPoint, u64),
            );
        }
        decl.register()
    }

    /// 메인 스레드에서 호출해야 한다.
    pub(super) unsafe fn begin_session(
        ns_window: usize,
        paths: Vec<String>,
        image_bytes: &[u8],
        on_event: Channel<NativeDragEvent>,
    ) -> Result<(), String> {
        let window = ns_window as Id;
        let content_view: Id = msg_send![window, contentView];
        if content_view.is_null() {
            return Err("창의 contentView가 없습니다".into());
        }
        let position: NSPoint = msg_send![window, mouseLocationOutsideOfEventStream];

        let data: Id = msg_send![class!(NSData), dataWithBytes: image_bytes.as_ptr() as *const c_void length: image_bytes.len()];
        let image: Id = msg_send![class!(NSImage), alloc];
        let image: Id = msg_send![image, initWithData: data];
        if image.is_null() {
            return Err("드래그 이미지를 만들 수 없습니다".into());
        }
        let size: NSSize = msg_send![image, size];
        let frame = NSRect {
            origin: NSPoint { x: position.x - size.width / 2.0, y: position.y - size.height / 2.0 },
            size,
        };

        let items: Id = msg_send![class!(NSMutableArray), array];
        for path in &paths {
            // isDirectory를 지정하지 않으면 실제 파일 시스템을 보고 폴더 여부를 정한다
            let url: Id = msg_send![class!(NSURL), fileURLWithPath: ns_string(path)];
            let item: Id = msg_send![class!(NSDraggingItem), alloc];
            let item: Id = msg_send![item, initWithPasteboardWriter: url];
            let _: () = msg_send![item, setDraggingFrame: frame contents: image];
            let _: () = msg_send![items, addObject: item];
        }

        let app: Id = msg_send![class!(NSApplication), sharedApplication];
        let current_event: Id = msg_send![app, currentEvent];
        let timestamp: f64 = if current_event.is_null() {
            let info: Id = msg_send![class!(NSProcessInfo), processInfo];
            msg_send![info, systemUptime]
        } else {
            msg_send![current_event, timestamp]
        };
        let window_number: i64 = msg_send![window, windowNumber];
        let null_context: Id = std::ptr::null_mut();
        let drag_event: Id = msg_send![class!(NSEvent),
            mouseEventWithType: NS_EVENT_TYPE_LEFT_MOUSE_DRAGGED
            location: position
            modifierFlags: 0u64
            timestamp: timestamp
            windowNumber: window_number
            context: null_context
            eventNumber: 0i64
            clickCount: 1i64
            pressure: 1.0f32];
        if drag_event.is_null() {
            return Err("드래그 이벤트를 만들 수 없습니다".into());
        }

        let state = Box::new(DragState {
            paths,
            on_event,
            own_pid: std::process::id() as i32,
            start_front_pid: frontmost_pid(),
            hover_pid: None,
            hover_since: Instant::now(),
            last_probe: None,
            activated: HashSet::new(),
        });
        // 소스 객체는 세션이 끝날 때까지 살아 있어야 하므로 해제하지 않는다 (플러그인과 동일)
        let source: Id = msg_send![source_class(), alloc];
        let source: Id = msg_send![source, init];
        (*source).set_ivar::<*mut c_void>(STATE_IVAR, Box::into_raw(state) as *mut c_void);

        let session: Id = msg_send![content_view, beginDraggingSessionWithItems: items event: drag_event source: source];
        if session.is_null() {
            let ptr = *(*source).get_ivar::<*mut c_void>(STATE_IVAR) as *mut DragState;
            (*source).set_ivar::<*mut c_void>(STATE_IVAR, std::ptr::null_mut());
            if !ptr.is_null() {
                drop(Box::from_raw(ptr));
            }
            return Err("드래그 세션을 시작하지 못했습니다".into());
        }
        Ok(())
    }
}
