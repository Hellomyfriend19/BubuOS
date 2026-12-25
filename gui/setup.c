#include "render.h"
#include "spring.h"
#include "config.h"

static SystemConfig pending_cfg = {THEME_LIGHT, 0x007AFF, DOCK_BOTTOM, "BubuPC"};
static Spring page_transition = {0.0f, 0.0f, 0.0f, 300.0f, 30.0f, 1.0f};

// Colors based on theme
#define COLOR_LIGHT_BG 0xFFF5F5F7
#define COLOR_DARK_BG  0xFF1C1C1E
#define COLOR_CARD     0xFFFFFFFF

void draw_setup_button(uint32_t* buf, int x, int y, int w, int h, char* label, uint32_t color) {
    // Draw rounded button with accent color
    draw_rect_rounded(buf, x, y, w, h, 10, color);
    // Note: Text rendering (bitmap font) would go here
}

void setup_render_frame(uint32_t* back_buffer) {
    // 1. Update Physics
    spring_update(&page_transition, 0.016f);

    // 2. Clear Background
    uint32_t bg_color = (pending_cfg.theme == THEME_LIGHT) ? COLOR_LIGHT_BG : COLOR_DARK_BG;
    render_clear(back_buffer, bg_color);

    // 3. Draw Setup "Card" (The main window)
    // We animate the Y position of the card using the page_transition spring
    int card_y = 150 + (int)(page_transition.position * 50.0f);
    draw_rect_rounded(back_buffer, 256, card_y, 512, 400, 20, 0xFFFFFFFF);

    // 4. Draw Theme Selection
    draw_rect_rounded(back_buffer, 300, card_y + 100, 100, 100, 10, 0xFFEEEEEE); // Light option
    draw_rect_rounded(back_buffer, 450, card_y + 100, 100, 100, 10, 0xFF333333); // Dark option

    // Draw Accent Color Pickers
    uint32_t accents[] = {0xFF007AFF, 0xFFFF3B30, 0xFF34C759, 0xFFFF9500};
    for(int i = 0; i < 4; i++) {
        draw_rect_rounded(back_buffer, 300 + (i * 60), card_y + 250, 40, 40, 20, accents[i]);
    }

    // 5. Draw "Finish" Button
    draw_setup_button(back_buffer, 412, card_y + 330, 200, 40, "Finish Setup", pending_cfg.accent_color);
}

// Logic to handle mouse clicks during setup
void setup_handle_click(int x, int y) {
    // Logic for toggling pending_cfg based on coordinates...
    // Example: Click Dark Mode
    if (x > 450 && x < 550 && y > 250 && y < 350) {
        pending_cfg.theme = THEME_DARK;
    }
    
    // Once "Finish" is clicked:
    // 1. Save config to FAT32
    // 2. Transition page_transition.target = 1.0 (to fly away)
    // 3. Launch BubuShell Home Screen
}