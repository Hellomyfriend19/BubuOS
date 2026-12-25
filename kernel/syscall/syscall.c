#include <stdint.h>
#include "../proc/proc.h"
#include "../fs/vfs.h"

typedef int64_t (*syscall_handler_t)(uint64_t, uint64_t, uint64_t, uint64_t, uint64_t);

// Simple Syscall Table
int64_t sys_yield() { yield(); return 0; }
int64_t sys_exit(int code) { /* Terminate current_proc */ return 0; }
int64_t sys_write(int fd, const char* buf, size_t size) { 
    // Logic to write to VFS
    return size; 
}

static syscall_handler_t syscall_table[] = {
    [0] = (syscall_handler_t)sys_yield,
    [1] = (syscall_handler_t)sys_exit,
    [2] = (syscall_handler_t)sys_write,
    // ... add open, read, mmap here
};

void syscall_dispatcher(cpu_context_t* regs) {
    uint64_t syscall_num = regs->rax;
    
    if (syscall_num < 3) {
        regs->rax = syscall_table[syscall_num](regs->rdi, regs->rsi, regs->rdx, regs->r10, regs->r8);
    }
}