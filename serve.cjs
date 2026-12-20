const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const port = Number(process.env.PORT || 8080);
const contentTypes = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.sql': 'text/plain; charset=utf-8',
    '.wasm': 'application/wasm',
    '.png': 'image/png',
};

http.createServer((request, response) => {
    let file;
    try {
        file = path.resolve(
            root,
            '.' + decodeURIComponent(new URL(request.url, 'http://localhost').pathname),
        );
    } catch (_error) {
        response.writeHead(400);
        return response.end('Vigane aadress.');
    }
    if (file === root) file = path.join(root, 'index.html');
    if (!file.startsWith(root + path.sep) || !contentTypes[path.extname(file)]) {
        response.writeHead(404);
        return response.end('Faili ei leitud.');
    }
    fs.readFile(file, (error, data) => {
        if (error) {
            response.writeHead(404);
            return response.end('Faili ei leitud.');
        }
        response.writeHead(200, { 'Content-Type': contentTypes[path.extname(file)] });
        response.end(data);
    });
}).listen(port, '127.0.0.1', () => console.log(`Mäng: http://127.0.0.1:${port}`));
