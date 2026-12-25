#include <stdint.h>
#include <stddef.h>

#define BLOCK_SIZE 4096
#define BLOCKS_PER_BYTE 8

static uint8_t* memory_bitmap = 0;
static size_t max_blocks = 0;
static size_t used_blocks = 0;

// Initialize the bitmap based on available memory (passed from bootloader)
void pmm_init(size_t mem_size, uint8_t* bitmap_address) {
    max_blocks = mem_size / BLOCK_SIZE;
    memory_bitmap = bitmap_address;
    
    // Initially mark all memory as used (1), we will free what is available later
    for (size_t i = 0; i < max_blocks / BLOCKS_PER_BYTE; i++) {
        memory_bitmap[i] = 0xFF;
    }
}

// Mark a specific memory block as free (0)
void pmm_free_block(size_t block) {
    memory_bitmap[block / BLOCKS_PER_BYTE] &= ~(1 << (block % BLOCKS_PER_BYTE));
    used_blocks--;
}

// Mark a specific memory block as used (1)
void pmm_use_block(size_t block) {
    memory_bitmap[block / BLOCKS_PER_BYTE] |= (1 << (block % BLOCKS_PER_BYTE));
    used_blocks++;
}

// Find the first free block and allocate it
void* pmm_alloc_block() {
    if (max_blocks - used_blocks == 0) return NULL; // Out of memory

    for (size_t i = 0; i < max_blocks / BLOCKS_PER_BYTE; i++) {
        if (memory_bitmap[i] != 0xFF) {
            for (int j = 0; j < 8; j++) {
                if (!(memory_bitmap[i] & (1 << j))) {
                    size_t block = i * BLOCKS_PER_BYTE + j;
                    pmm_use_block(block);
                    return (void*)(block * BLOCK_SIZE);
                }
            }
        }
    }
    return NULL;
}