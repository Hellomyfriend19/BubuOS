#include "../gui/window.h"
#include "../gui/font.h"

static Window web_win;
static char url_bar[128] = "http://bubu.os";
static char page_content[2048] = "Loading BubuOS Homepage...";

void bubuweb_init() {
    window_init(&web_win, 50, 50, 900, 600, "BubuWeb");
}

void bubuweb_on_receive(tcp_header_t* tcp, uint8_t* payload) {
    // Basic HTTP parser: look for the body after \r\n\r\n
    // Update page_content with the received data
}

void bubuweb_draw_content(uint32_t* back_buffer) {
    window_render(back_buffer, &web_win);
    
    int ix = web_win.x;
    int iy = web_win.y;

    // 1. Draw URL Bar (macOS Safari style)
    draw_rect_rounded(back_buffer, ix + 100, iy + 35, 700, 25, 6, 0xFFF0F0F0);
    draw_string(back_buffer, ix + 110, iy + 40, url_bar, 0xFF666666);

    // 2. Draw Browser Content Area
    draw_rect(back_buffer, ix + 2, iy + 70, web_win.w - 4, web_win.h - 72, 0xFFFFFFFF);
    
    // Render the "Web Page" (Simulating basic HTML rendering)
    draw_string(back_buffer, ix + 20, iy + 90, "Welcome to the Bubu Web!", 0xFF000000);
    draw_rect(back_buffer, ix + 20, iy + 115, 860, 2, 0xFF007AFF); // Header underline
    
    draw_string(back_buffer, ix + 20, iy + 140, page_content, 0xFF333333);
}