#include "window.h"

void window_init(Window* win, int x, int y, int w, int h, const char* title) {
    win->x = x; win->y = y; win->w = w; win->h = h;
    // Open animation: scale 0.85 -> 1.0, stiffness 280, damping 22
    win->scale_spring = (Spring){1.0f, 0.85f, 0.0f, 280.0f, 22.0f, 1.0f};
    win->opacity_spring = (Spring){1.0f, 0.0f, 0.0f, 200.0f, 20.0f, 1.0f};
    win->is_active = 1;
}

void window_render(uint32_t* back_buffer, Window* win) {
    float dt = 0.016f;
    spring_update(&win->scale_spring, dt);
    spring_update(&win->opacity_spring, dt);

    float s = win->scale_spring.position;
    int cur_w = (int)(win->w * s);
    int cur_h = (int)(win->h * s);
    int cur_x = win->x + (win->w - cur_w) / 2;
    int cur_y = win->y + (win->h - cur_h) / 2;

    uint32_t alpha = ((uint32_t)(win->opacity_spring.position * 255)) << 24;
    
    // Draw Shadow (Subtle)
    draw_rect_rounded(back_buffer, cur_x + 4, cur_y + 4, cur_w, cur_h, 12, 0x40000000);
    // Draw Window Body
    draw_rect_rounded(back_buffer, cur_x, cur_y, cur_w, cur_h, 12, 0xFFFFFFFF | alpha);
    // Draw Title Bar
    draw_rect_rounded(back_buffer, cur_x, cur_y, cur_w, 30, 12, 0xFFEEEEEE | alpha);
}