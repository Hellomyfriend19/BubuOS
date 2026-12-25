# Cross-compiler toolchain
CC = i686-elf-gcc
LD = i686-elf-ld
ASM = nasm

CFLAGS = -ffreestanding -O2 -Wall -Wextra -fno-exceptions -m32
LDFLAGS = -T kernel/linker.ld -nostdlib

# Directories
BOOT_DIR = boot
KERNEL_DIR = kernel
BUILD_DIR = build

all: setup bubuos.img

setup:
	mkdir -p $(BUILD_DIR)

$(BUILD_DIR)/boot.bin: $(BOOT_DIR)/boot.asm
	$(ASM) -f bin $< -o $@

$(BUILD_DIR)/kernel.o: $(KERNEL_DIR)/kernel.c
	$(CC) $(CFLAGS) -c $< -o $@

$(BUILD_DIR)/kernel.bin: $(BUILD_DIR)/kernel.o
	$(LD) $(LDFLAGS) $< -o $@

bubuos.img: $(BUILD_DIR)/boot.bin $(BUILD_DIR)/kernel.bin tools/mkimage.sh
	bash tools/mkimage.sh

clean:
	rm -rf $(BUILD_DIR) bubuos.img