#!/usr/bin/env python3
import os
import json
from http.server import HTTPServer, BaseHTTPRequestHandler
import urllib.parse

class FileListHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/list-chat-files':
            # Get all chat*.json files in the current directory
            chat_files = []
            for filename in os.listdir('.'):
                if filename.startswith('chat') and filename.endswith('.json'):
                    chat_files.append(filename)
            
            # Sort files for consistent ordering
            chat_files.sort()
            
            # Return JSON response
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps(chat_files).encode())
        else:
            # Serve static files (existing functionality)
            self.serve_static_file()
    
    def serve_static_file(self):
        # Simple static file server
        try:
            if self.path == '/':
                self.path = '/index.html'
            
            file_path = '.' + self.path
            if os.path.exists(file_path) and os.path.isfile(file_path):
                with open(file_path, 'rb') as f:
                    content = f.read()
                
                # Set content type
                if file_path.endswith('.html'):
                    self.send_response(200)
                    self.send_header('Content-type', 'text/html')
                elif file_path.endswith('.css'):
                    self.send_response(200)
                    self.send_header('Content-type', 'text/css')
                elif file_path.endswith('.js'):
                    self.send_response(200)
                    self.send_header('Content-type', 'application/javascript')
                elif file_path.endswith('.json'):
                    self.send_response(200)
                    self.send_header('Content-type', 'application/json')
                else:
                    self.send_response(200)
                    self.send_header('Content-type', 'application/octet-stream')
                
                self.end_headers()
                self.wfile.write(content)
            else:
                self.send_response(404)
                self.end_headers()
        except Exception as e:
            self.send_response(500)
            self.end_headers()

if __name__ == '__main__':
    server = HTTPServer(('localhost', 8000), FileListHandler)
    print("Server running at http://localhost:8000")
    print("Press Ctrl+C to stop")
    server.serve_forever()
