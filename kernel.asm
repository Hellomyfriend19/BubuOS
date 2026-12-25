[bits 32]
[org 0x1000]

start:
    mov dword [0xB8000], 0x2F4B2F4F   ; prints "OK" in VGA memory
    jmp $