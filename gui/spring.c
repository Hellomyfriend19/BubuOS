#include <stdint.h>

typedef struct {
    float target;
    float position;
    float velocity;
    float stiffness; // e.g., 280
    float damping;   // e.g., 22
    float mass;      // usually 1.0
} Spring;

// Update the spring based on delta time (dt is usually 1/60 for 60fps)
void spring_update(Spring* s, float dt) {
    float force = -s->stiffness * (s->position - s->target);
    float damping_force = -s->damping * s->velocity;
    float acceleration = (force + damping_force) / s->mass;

    s->velocity += acceleration * dt;
    s->position += s->velocity * dt;
}

// BubuShell default animation constants
#define SPRING_WIN_OPEN_STIFFNESS 280.0f
#define SPRING_WIN_OPEN_DAMPING   22.0f
#define SPRING_DOCK_STIFFNESS     400.0f
#define SPRING_DOCK_DAMPING       28.0f