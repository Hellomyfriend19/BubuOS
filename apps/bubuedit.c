#include "../gui/window.h"
#include "../gui/font.h"

static Window edit_win;

void bubuedit_init() {
    window_init(&edit_win, 250, 200, 500, 400, "BubuEdit");
}

void bubuedit_draw_content(uint32_t* back_buffer) {
    window_render(back_buffer, &edit_win);
    
    int ix = edit_win.x;
    int iy = edit_win.y;

    // Line Number Sidebar
    draw_rect(back_buffer, ix + 1, iy + 31, 30, edit_win.h - 32, 0xFFEEEEEE);
    draw_string(back_buffer, ix + 5, iy + 40, "1", 0xFFAAAAAA);
    
    // Editor area
    draw_string(back_buffer, ix + 40, iy + 40, "#include <bubuos.h>", 0xFFD73A49); // Syntax Red
    draw_string(back_buffer, ix + 40, iy + 58, "int main() { return 0; }", 0xFF005CC5); // Syntax Blue
}