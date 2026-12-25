#include "../gui/window.h"
#include "../fs/vfs.h"

static Window file_win;
static char current_path[256] = "/";

void bubufiles_init() {
    window_init(&file_win, 150, 100, 700, 500, "BubuFiles");
}

void bubufiles_draw_content(uint32_t* back_buffer) {
    // 1. Draw the window frame
    window_render(back_buffer, &file_win);

    int content_x = file_win.x + 10;
    int content_y = file_win.y + 40;

    // 2. Draw Sidebar (Pane 1)
    draw_rect_rounded(back_buffer, content_x, content_y, 180, 450, 8, 0xFFF8F8F8);
    
    // Sidebar items (Mocking bookmark icons)
    for(int i = 0; i < 4; i++) {
        draw_rect_rounded(back_buffer, content_x + 10, content_y + 15 + (i * 40), 160, 30, 6, 0xFFE0E0E0);
    }

    // 3. Draw File Grid (Pane 2)
    vfs_node_t* dir = vfs_open(current_path);
    // If directory contains files, draw them as icons
    for(int i = 0; i < 8; i++) {
        int gx = content_x + 200 + (i % 4 * 120);
        int gy = content_y + (i / 4 * 120);
        
        // File Icon
        draw_rect_rounded(back_buffer, gx + 20, gy + 10, 60, 60, 8, 0xFF007AFF);
        // File Label placeholder
        draw_rect(back_buffer, gx + 10, gy + 80, 80, 10, 0xFFAAAAAA);
    }
}