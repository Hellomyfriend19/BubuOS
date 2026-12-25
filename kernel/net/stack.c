#include "net.h"

// Your BubuOS IP (Static for now)
uint32_t my_ip = 0xC0A8010A; // 192.168.1.10

void net_handle_packet(uint8_t* data, uint32_t len) {
    eth_header_t* eth = (eth_header_t*)data;
    
    // Check if it's an IPv4 packet
    if (eth->type == 0x0008) { // Network byte order for 0x0800
        ipv4_header_t* ip = (ipv4_header_t*)(data + sizeof(eth_header_t));
        
        if (ip->proto == 6) { // TCP
            tcp_header_t* tcp = (tcp_header_t*)((uint8_t*)ip + (ip->ver_ihl & 0x0F) * 4);
            // Dispatch to BubuWeb if dest_port is what we expect
            bubuweb_on_receive(tcp, (uint8_t*)tcp + (tcp->flags >> 12) * 4);
        }
    }
}