#include "proc.h"
#include "../mm/pmm.h"
#include "vmm.h"

static process_t* current_proc = NULL;
static process_t* proc_list_head = NULL;
static int next_pid = 1;

extern void switch_context(uint64_t* old_stack, uint64_t new_stack, uint64_t new_cr3);

void proc_init() {
    // Create the initial "Kernel Idle" process
    current_proc = (process_t*)pmm_alloc_block();
    current_proc->pid = 0;
    current_proc->state = RUNNING;
    current_proc->next = current_proc; // Circular
    proc_list_head = current_proc;
}

void proc_create(void (*entry_point)()) {
    process_t* new_proc = (process_t*)pmm_alloc_block();
    new_proc->pid = next_pid++;
    new_proc->state = READY;
    
    // Each process gets its own page directory (cloned from kernel)
    new_proc->page_directory = vmm_create_user_directory(); 

    // Set up a kernel stack for the process
    void* stack_phys = pmm_alloc_block();
    uint64_t* stack = (uint64_t*)((uint64_t)stack_phys + 4096);

    // Prepare the stack so switch_context "returns" to entry_point
    *(--stack) = 0x10;             // SS (Data segment)
    *(--stack) = (uint64_t)stack;  // RSP
    *(--stack) = 0x202;            // RFLAGS (Interrupts enabled)
    *(--stack) = 0x08;             // CS (Code segment)
    *(--stack) = (uint64_t)entry_point; // RIP

    // Push dummy registers for the 'pop' sequence in switch_context
    for(int i = 0; i < 15; i++) *(--stack) = 0;

    new_proc->stack_pointer = (uint64_t)stack;

    // Add to circular list
    new_proc->next = proc_list_head->next;
    proc_list_head->next = new_proc;
}

void schedule() {
    if (!current_proc) return;

    process_t* prev = current_proc;
    current_proc = current_proc->next;

    // Only switch if the next process is READY or RUNNING
    if (current_proc->state == READY || current_proc->state == RUNNING) {
        switch_context(&prev->stack_pointer, current_proc->stack_pointer, (uint64_t)current_proc->page_directory);
    }
}