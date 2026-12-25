#!/bin/bash
set -e

BUILD_DIR="build"
IMG="bubuos.img"

echo "Creating BubuOS disk image..."

# Create an empty 1.44MB floppy image
dd if=/dev/zero of=$IMG bs=1024 count=1440 2>/dev/null

# Write the boot sector (Sector 0) without truncating
dd if=$BUILD_DIR/boot.bin of=$IMG conv=notrunc 2>/dev/null

# Write the kernel starting at Sector 1
dd if=$BUILD_DIR/kernel.bin of=$IMG seek=1 conv=notrunc 2>/dev/null

echo "Disk image built successfully: $IMG"