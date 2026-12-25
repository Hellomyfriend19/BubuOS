#include "../gui/window.h"
#include "../gui/font.h"
#include <string.h>

static Window term_win;
static char term_buffer[25][80];
static int cursor_x = 0, cursor_y = 0;

void bubuterm_init() {
    window_init(&term_win, 200, 150, 640, 400, "BubuTerm");
    // Clear buffer
    memset(term_buffer, 0, sizeof(term_buffer));
    strcpy(term_buffer[0], "BubuOS CLI v1.0");
    strcpy(term_buffer[1], "bubu@bubuos: / $ ");
    cursor_y = 1;
    cursor_x = 17;
}

void bubuterm_draw_content(uint32_t* back_buffer) {
    window_render(back_buffer, &term_win);
    
    // Terminal interior (Black background)
    int inner_x = term_win.x + 5;
    int inner_y = term_win.y + 35;
    draw_rect(back_buffer, inner_x, inner_y, term_win.w - 10, term_win.h - 40, 0xFF000000);

    // Draw text from buffer
    for (int i = 0; i <= cursor_y; i++) {
        draw_string(back_buffer, inner_x + 5, inner_y + 5 + (i * 18), term_buffer[i], 0xFF00FF00); // Classic Green
    }
    
    // Animated cursor (blink logic)
    static int blink = 0;
    if ((blink++ / 30) % 2 == 0) {
        draw_rect(back_buffer, inner_x + 5 + (cursor_x * 8), inner_y + 5 + (cursor_y * 18), 8, 16, 0xFF00FF00);
    }
}