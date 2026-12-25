#include "render.h"

static Framebuffer hw_fb;

/**
 * Initializes the renderer with the hardware framebuffer details.
 */
void render_init(uint32_t* hw_buffer_addr, uint32_t w, uint32_t h, uint32_t p) {
    hw_fb.buffer = hw_buffer_addr;
    hw_fb.width = w;
    hw_fb.height = h;
    hw_fb.pitch = p;
    hw_fb.bpp = 32;
}

/**
 * Performs a fast integer-based alpha blend.
 * fg color format: 0xAARRGGBB
 */
uint32_t alpha_blend(uint32_t bg, uint32_t fg) {
    uint32_t alpha = (fg >> 24) & 0xFF;
    
    if (alpha == 255) return fg;
    if (alpha == 0)   return bg;

    uint32_t rb = (bg >> 16) & 0xFF;
    uint32_t gb = (bg >> 8) & 0xFF;
    uint32_t bb = bg & 0xFF;

    uint32_t rf = (fg >> 16) & 0xFF;
    uint32_t gf = (fg >> 8) & 0xFF;
    uint32_t bf = fg & 0xFF;

    uint32_t r = ((rf * alpha) + (rb * (255 - alpha))) >> 8;
    uint32_t g = ((gf * alpha) + (gb * (255 - alpha))) >> 8;
    uint32_t b = ((bf * alpha) + (bb * (255 - alpha))) >> 8;

    return (r << 16) | (g << 8) | b;
}

/**
 * Low-level pixel write with bounds checking and transparency support.
 */
void draw_pixel(uint32_t* target_buffer, uint32_t x, uint32_t y, uint32_t color) {
    if (x >= hw_fb.width || y >= hw_fb.height) return;

    // Calculate offset based on hardware pitch (usually width * 4)
    uint32_t offset = (y * (hw_fb.pitch / 4)) + x;

    // Check alpha channel
    if ((color >> 24) < 255) {
        target_buffer[offset] = alpha_blend(target_buffer[offset], color);
    } else {
        target_buffer[offset] = color;
    }
}

/**
 * Draws a filled rectangle to the specified buffer.
 */
void draw_rect(uint32_t* target_buffer, uint32_t x, uint32_t y, uint32_t w, uint32_t h, uint32_t color) {
    for (uint32_t i = y; i < y + h; i++) {
        for (uint32_t j = x; j < x + w; j++) {
            draw_pixel(target_buffer, j, i, color);
        }
    }
}

/**
 * Draws a rounded rectangle (used for BubuShell buttons and dock).
 * Simple implementation using distance check for corners.
 */
void draw_rect_rounded(uint32_t* target_buffer, uint32_t x, uint32_t y, uint32_t w, uint32_t h, uint32_t r, uint32_t color) {
    for (uint32_t i = y; i < y + h; i++) {
        for (uint32_t j = x; j < x + w; j++) {
            int dx = 0, dy = 0;
            if (j < x + r) dx = (x + r) - j;
            else if (j > x + w - r) dx = j - (x + w - r);
            
            if (i < y + r) dy = (y + r) - i;
            else if (i > y + h - r) dy = i - (y + h - r);

            if (dx * dx + dy * dy <= r * r) {
                draw_pixel(target_buffer, j, i, color);
            } else if (dx == 0 || dy == 0) {
                draw_pixel(target_buffer, j, i, color);
            }
        }
    }
}

/**
 * Blits (copies) the entire back buffer to the physical hardware display.
 */
void render_copy(uint32_t* src, uint32_t* dest) {
    uint32_t size = (hw_fb.pitch / 4) * hw_fb.height;
    for (uint32_t i = 0; i < size; i++) {
        dest[i] = src[i];
    }
}

/**
 * Fills a buffer with a single color.
 */
void render_clear(uint32_t* target_buffer, uint32_t color) {
    draw_rect(target_buffer, 0, 0, hw_fb.width, hw_fb.height, color);
}