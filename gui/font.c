#include "render.h"

// 8x16 font bitmask (Example for 'A')
static uint8_t font_basic[128][16] = {
    ['A'] = {0x00, 0x18, 0x24, 0x42, 0x42, 0x7E, 0x42, 0x42, 0x42, 0x00},
    ['B'] = {0x00, 0x7C, 0x22, 0x22, 0x3C, 0x22, 0x22, 0x7C, 0x00},
    // ... complete ASCII set goes here
};

void draw_char(uint32_t* buf, int x, int y, char c, uint32_t color) {
    uint8_t* glyph = font_basic[(int)c];
    for (int cy = 0; cy < 16; cy++) {
        for (int cx = 0; cx < 8; cx++) {
            if (glyph[cy] & (1 << (7 - cx))) {
                draw_pixel(buf, x + cx, y + cy, color);
            }
        }
    }
}

void draw_string(uint32_t* buf, int x, int y, const char* str, uint32_t color) {
    while (*str) {
        draw_char(buf, x, y, *str++, color);
        x += 8; // Advance 8 pixels
    }
}