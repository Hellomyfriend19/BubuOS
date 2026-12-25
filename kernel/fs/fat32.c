#include "vfs.h"
#include "../drivers/storage.h"

// FAT32 Boot Sector Info
typedef struct {
    uint8_t boot_jmp[3];
    char oem_name[8];
    uint16_t bytes_per_sector;
    uint8_t sectors_per_cluster;
    // ... other FAT32 fields
} __attribute__((packed)) fat32_header_t;

int fat32_read(vfs_node_t* node, size_t offset, size_t size, uint8_t* buffer) {
    // 1. Calculate cluster chain from node->device_data
    // 2. Call storage_read_sectors()
    // 3. Copy data to buffer
    return size;
}

vfs_ops_t fat32_ops = {
    .read = fat32_read,
    .write = NULL, // Implementation for Stage 4
    .open = NULL,
    .close = NULL
};