pub mod modules;
pub use quickfolder_core::helpers;
pub use quickfolder_core::helpers::*;
pub use modules::*;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // 웹뷰가 만들어지기 전에 처리해야 한다. 실행 중에는 캐시 폴더가 잠겨 삭제할 수 없다.
    crate::modules::system_ops::purge_stale_webview_cache_if_pending();

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_drag::init())
        .invoke_handler(tauri::generate_handler![
            open_folder,
            get_app_pid_under_cursor,
            activate_app_by_pid,
            start_native_file_drag,
            open_terminal,
            run_terminal_command,
            open_sac_settings,
            open_external_url,
            copy_path,
            select_folder,
            list_directory,
            read_cached_listing,
            write_cached_listing,
            materialize_archive_paths,
            list_system_roots,
            calculate_folder_size,
            get_image_dimensions,
            get_file_thumbnail,
            get_file_thumbnail_path,
            get_psd_thumbnail,
            get_psd_thumbnail_path,
            get_psd_preview_path,
            prewarm_psd_preview,
            get_file_icon,
            check_duplicate_items,
            analyze_folder_merge,
            merge_folders,
            copy_items,
            copy_items_with_progress,
            transfer_items_with_progress,
            duplicate_items,
            move_items,
            delete_items,
            delete_items_elevated,
            restore_trash_items,
            create_directory,
            create_text_file,
            write_text_file,
            rename_item,
            quick_look,
            is_directory,
            ensure_thumbnails_batch,
            get_video_thumbnail,
            get_video_thumbnail_path,
            compress_to_zip,
            extract_archive,
            open_with_app,
            open_in_photoshop,
            open_in_photocat,
            open_in_blender,
            read_text_file,
            write_files_to_clipboard,
            read_files_from_clipboard,
            paste_image_from_clipboard,
            invalidate_thumbnail_cache,
            get_recent_files,
            search_files,
            find_duplicate_files,
            find_similar_images,
            get_git_status,
            check_ffmpeg,
            download_ffmpeg,
            install_ffmpeg,
            compress_video,
            trim_video,
            cut_video,
            concat_videos,
            video_to_gif,
            gif_to_mp4,
            pixelate_preview,
            clear_pixelate_preview_cache,
            pixelate_image,
            laigter_maps_preview,
            laigter_maps_export,
            sprite_sheet_preview,
            save_sprite_sheet,
            split_sprite_sheet,
            convert_to_ico,
            convert_to_icns,
            remove_white_bg_preview,
            remove_white_bg_save,
            ai_bg_status,
            ai_bg_install,
            ai_bg_preview,
            ai_bg_save,
            crop_image,
            save_annotated_image,
            compress_image_preview,
            compress_image,
            resize_image,
            compress_pdf,
            get_font_info,
            read_font_bytes,
            check_fonttools,
            download_fonttools,
            install_fonttools,
            merge_fonts,
            compress_gif,
            get_google_drive_file_id,
            set_google_drive_offline,
            extract_hwp_text,
            read_office_preview,
            mark_frontend_ready,
            mcp_setup_status,
            mcp_register,
            mcp_unregister,
            mcp_config_snippet,
            agent_status,
            agent_run,
            agent_cancel,
        ])
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            // 프론트엔드가 제한 시간 안에 마운트되지 않으면 WebView2 캐시 손상으로 보고 1회 복구한다.
            crate::modules::system_ops::spawn_white_screen_watchdog(app.handle());

            // 로컬 PSD 그리드 캐시 1회 정리(임베드→composite 전환). 시작 차단 방지로 별도 스레드.
            let handle = app.handle().clone();
            std::thread::spawn(move || {
                if let Ok(app_paths) = crate::modules::tauri_glue::app_paths(&handle) {
                    crate::modules::image_ops::migrate_psd_local_cache_once(&app_paths);
                }
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
