#include "vmm.h"
#include "pmm.h" // Requires pmm_alloc_block()

static pml4_entry_t* kernel_pml4;

// Helper to get the next level in the paging hierarchy
static uint64_t* get_next_level(uint64_t* current_level, uint32_t index, uint64_t flags) {
    if (current_level[index] & PAGE_PRESENT) {
        return (uint64_t*)((uint64_t)(current_level[index] & ~0xFFF));
    } else {
        // Allocate a new page for the next table level
        void* next_level_phys = pmm_alloc_block();
        if (!next_level_phys) return NULL;

        // Clear the new table (crucial for safety)
        uint64_t* next_level_virt = (uint64_t*)next_level_phys;
        for (int i = 0; i < 512; i++) next_level_virt[i] = 0;

        current_level[index] = (uint64_t)next_level_phys | flags | PAGE_PRESENT;
        return next_level_virt;
    }
}

void vmm_map_page(void* virtual_addr, void* physical_addr, uint64_t flags) {
    uint64_t addr = (uint64_t)virtual_addr;
    
    // Extract indices for the 4 levels
    uint32_t pml4_idx = (addr >> 39) & 0x1FF;
    uint32_t pdpt_idx = (addr >> 30) & 0x1FF;
    uint32_t pd_idx   = (addr >> 21) & 0x1FF;
    uint32_t pt_idx   = (addr >> 12) & 0x1FF;

    uint64_t* pdpt = get_next_level(kernel_pml4, pml4_idx, flags);
    uint64_t* pd   = get_next_level(pdpt, pdpt_idx, flags);
    uint64_t* pt   = get_next_level(pd, pd_idx, flags);

    pt[pt_idx] = (uint64_t)physical_addr | flags | PAGE_PRESENT;
}

void vmm_init() {
    // Allocate the root PML4 table
    kernel_pml4 = (pml4_entry_t*)pmm_alloc_block();
    for (int i = 0; i < 512; i++) kernel_pml4[i] = 0;

    // Identity map the first 4MB (Kernel + Bootloader + PMM)
    for (uint64_t i = 0; i < 0x400000; i += PAGE_SIZE) {
        vmm_map_page((void*)i, (void*)i, PAGE_WRITE);
    }

    // Map the Framebuffer for the GUI (assuming it's at 0xFD000000)
    // In a real scenario, this addr comes from the bootloader's GOP info
    for (uint64_t i = 0; i < 0x800000; i += PAGE_SIZE) { // Map 8MB
        vmm_map_page((void*)(0xFD000000 + i), (void*)(0xFD000000 + i), PAGE_WRITE | PAGE_PCD);
    }

    // Load the PML4 into the CR3 register to enable paging
    vmm_switch_directory(kernel_pml4);
}

void vmm_switch_directory(pml4_entry_t* pml4_phys) {
    __asm__ volatile("mov %0, %%cr3" : : "r"(pml4_phys));
}