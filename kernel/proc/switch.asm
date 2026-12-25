[bits 64]
global switch_context

; switch_context(uint64_t* old_stack, uint64_t new_stack, uint64_t new_cr3)
switch_context:
    ; Push all general purpose registers to the current stack
    push rax
    push rbx
    push rcx
    push rdx
    push rsi
    push rdi
    push rbp
    push r8
    push r9
    push r10
    push r11
    push r12
    push r13
    push r14
    push r15

    ; Save the old stack pointer
    mov [rdi], rsp

    ; Switch Page Tables (CR3)
    mov cr3, rdx

    ; Load the new stack pointer
    mov rsp, rsi

    ; Pop all registers from the new stack
    pop r15
    pop r14
    pop r13
    pop r12
    pop r11
    pop r10
    pop r9
    pop r8
    pop rbp
    pop rdi
    pop rsi
    pop rdx
    pop rcx
    pop rbx
    pop rax

    ret