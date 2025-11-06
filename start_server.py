
import os
import glob
import json
import subprocess

def update_chat_files():
    """
    Finds all chat*.json files and creates a list-chat-files file.
    """
    chat_files = [os.path.basename(f) for f in glob.glob("chat*.json")]
    chat_files.sort()
    with open("list-chat-files", "w") as f:
        json.dump(chat_files, f)
    print("Updated list-chat-files with:", chat_files)

def start_server():
    """
    Starts the http.server.
    """
    print("Starting server at http://localhost:8000")
    # Use Popen to run the server in the background
    server_process = subprocess.Popen(["python3", "-m", "http.server", "8000"])
    print(f"Server started with PID: {server_process.pid}")
    # Save the PID to a file to be able to stop it later
    with open(".server.pid", "w") as f:
        f.write(str(server_process.pid))
    server_process.wait()


if __name__ == "__main__":
    update_chat_files()
    start_server()
