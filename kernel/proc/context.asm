[bits 64]

global load_pml4
load_pml4:
    mov cr3, rdi    ; rdi is the first argument in x86-64 calling convention
    ret