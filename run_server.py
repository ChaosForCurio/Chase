
import uvicorn
import os
import sys

if __name__ == "__main__":
    # Get the directory where this script is located (d:\chase)
    base_dir = os.path.dirname(os.path.abspath(__file__))
    # Get the server directory (d:\chase\server)
    server_dir = os.path.join(base_dir, "server")
    
    print(f"Starting server from {server_dir}")
    
    # Run uvicorn with app_dir set to server_dir so imports in main.py work
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True, app_dir=server_dir)
