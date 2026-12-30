"""Open the local host page and list actual private IPv4 addresses in opt-in LAN mode."""
import ipaddress
import os
import socket
import sys
import threading
import time
import webbrowser
import uvicorn
from server import app

def addresses():
    networks=[ipaddress.ip_network(n) for n in ['10.0.0.0/8','172.16.0.0/12','192.168.0.0/16']]
    names=socket.getaddrinfo(socket.gethostname(),None,socket.AF_INET)
    return sorted({addr[0] for *_,addr in names if any(ipaddress.ip_address(addr[0]) in net for net in networks)})

if __name__ == "__main__":
    lan='--lan' in sys.argv
    port=int(os.getenv('PORT',8000))
    host='0.0.0.0' if lan else '127.0.0.1'
    if lan:
        ips=addresses()
        if not ips:sys.exit('No private network found. Connect to your private Wi-Fi or use start.bat.')
        from starlette.middleware.trustedhost import TrustedHostMiddleware
        app.add_middleware(TrustedHostMiddleware,allowed_hosts=['127.0.0.1','localhost',*ips])
        print('LAN mode - use only on trusted private Wi-Fi. HTTP demo only.')
        for ip in ips: print(f'Friend login: http://{ip}:{port}/#friends',flush=True)
    base=f'http://127.0.0.1:{port}'
    print('My progress:',base+'/data',flush=True)
    local=uvicorn.Server(uvicorn.Config(app,host=host,port=port,ws_max_size=4096,proxy_headers=False))
    def visit():
        for _ in range(130):
            if local.started:
                if not os.getenv('QI_NO_BROWSER'):webbrowser.open(base+('/#friends' if lan else '/'))
                break
            time.sleep(.1)
    threading.Thread(target=visit,daemon=True).start()
    local.run()
