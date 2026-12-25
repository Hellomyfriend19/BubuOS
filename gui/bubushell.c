// ... previous app externs ...
extern void bubuweb_init();
extern void bubuweb_draw_content(uint32_t* buf);

bool show_web = false;

void bubushell_main_loop(SystemConfig* cfg) {
    while(1) {
        // App Launcher Logic (Dock Clicks)
        if (mouse_buttons & 0x01 && mouse_y > 680) {
            // Icon 4: Browser
            if (mouse_x > 530 && mouse_x < 600) { show_web = true; bubuweb_init(); }
            // Icon 5: Media Player (BubuMusic)
            // Icon 6: Calculator (BubuCalc)
        }

        render_clear(g_back_buffer, bg_color);

        // Z-order Window Rendering
        if (show_files) bubufiles_draw_content(g_back_buffer);
        if (show_term)  bubuterm_draw_content(g_back_buffer);
        if (show_web)   bubuweb_draw_content(g_back_buffer);

        // ... draw menu bar and dock ...
        render_copy(g_back_buffer, (uint32_t*)HW_FB_ADDR);
    }
}