#include "io.h"
#include <stdint.h>

// Screen boundaries
#define MOUSE_MAX_X 1024
#define MOUSE_MAX_Y 768

// Global mouse state (accessed by bubushell.c)
int mouse_x = 512;
int mouse_y = 384;
uint8_t mouse_buttons = 0;

static uint8_t mouse_cycle = 0;
static int8_t mouse_byte[3];

// Initialize the PS/2 mouse
void mouse_init() {
    uint8_t status;

    // Enable the auxiliary mouse device
    outb(0x64, 0xA8);
    
    // Enable interrupts
    outb(0x64, 0x20);
    status = (inb(0x60) | 2);
    outb(0x64, 0x60);
    outb(0x60, status);

    // Tell the mouse to use default settings and start sending packets
    outb(0x64, 0xD4);
    outb(0x60, 0xF4);
    inb(0x60); // Acknowledge
}

// Called by the Interrupt Service Routine (IRQ 12)
void mouse_handler() {
    uint8_t data = inb(0x60);

    switch(mouse_cycle) {
        case 0:
            mouse_byte[0] = data;
            if (!(data & 0x08)) return; // Out of sync
            mouse_cycle++;
            break;
        case 1:
            mouse_byte[1] = data;
            mouse_cycle++;
            break;
        case 2:
            mouse_byte[2] = data;
            
            // Process the movement
            mouse_buttons = mouse_byte[0] & 0x07;
            int x_delta = mouse_byte[1];
            int y_delta = mouse_byte[2];

            // Sign bit handling
            if (mouse_byte[0] & 0x10) x_delta -= 256;
            if (mouse_byte[0] & 0x20) y_delta -= 256;

            mouse_x += x_delta;
            mouse_y -= y_delta; // Y is inverted in screen coords

            // Clamp to screen
            if (mouse_x < 0) mouse_x = 0;
            if (mouse_y < 0) mouse_y = 0;
            if (mouse_x > MOUSE_MAX_X) mouse_x = MOUSE_MAX_X;
            if (mouse_y > MOUSE_MAX_Y) mouse_y = MOUSE_MAX_Y;

            mouse_cycle = 0;
            break;
    }
}