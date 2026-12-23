# Zero-Dependency High-Performance Local HTTP Server for Nicks Computers (TcpListener)
param([int]$Port = 8080)

$Root = $PSScriptRoot
if (-not $Root) { $Root = (Get-Location).Path }

try {
    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $Port)
    $listener.Start()
} catch {
    $Port = 8888
    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $Port)
    $listener.Start()
}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " 🚀 NICKS COMPUTERS SERVER RUNNING" -ForegroundColor Green
Write-Host " Storefront: http://127.0.0.1:$Port/" -ForegroundColor Yellow
Write-Host " Admin Panel: http://127.0.0.1:$Port/admin.html" -ForegroundColor Magenta
Write-Host "==========================================================" -ForegroundColor Cyan

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".htm"  = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".svg"  = "image/svg+xml"
    ".ico"  = "image/x-icon"
}

while ($true) {
    try {
        $client = $listener.AcceptTcpClient()
        $stream = $client.GetStream()
        $buffer = New-Object byte[] 4096
        $readCount = $stream.Read($buffer, 0, $buffer.Length)
        
        if ($readCount -gt 0) {
            $reqText = [System.Text.Encoding]::ASCII.GetString($buffer, 0, $readCount)
            $firstLine = $reqText.Split([char]10)[0].Trim()
            $parts = $firstLine.Split(" ")
            
            if ($parts.Length -ge 2) {
                $rawPath = $parts[1].Split("?")[0].TrimStart('/').Replace('/', '\')
                if ([string]::IsNullOrWhiteSpace($rawPath)) {
                    $rawPath = "index.html"
                }

                $fullRoot = [System.IO.Path]::GetFullPath($Root)
                $filePath = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($fullRoot, $rawPath))

                if ($filePath.StartsWith($fullRoot) -and [System.IO.File]::Exists($filePath)) {
                    $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
                    $mime = "application/octet-stream"
                    if ($mimeTypes.ContainsKey($ext)) { $mime = $mimeTypes[$ext] }

                    $bytes = [System.IO.File]::ReadAllBytes($filePath)
                    $header = "HTTP/1.1 200 OK`r`nContent-Type: $mime`r`nContent-Length: $($bytes.Length)`r`nAccess-Control-Allow-Origin: *`r`nConnection: close`r`n`r`n"
                    $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($header)

                    $stream.Write($headerBytes, 0, $headerBytes.Length)
                    $stream.Write($bytes, 0, $bytes.Length)
                } else {
                    $notFound = [System.Text.Encoding]::UTF8.GetBytes("<h1>404 Not Found</h1><p>File $rawPath not found</p>")
                    $header = "HTTP/1.1 404 Not Found`r`nContent-Type: text/html`r`nContent-Length: $($notFound.Length)`r`nConnection: close`r`n`r`n"
                    $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($header)

                    $stream.Write($headerBytes, 0, $headerBytes.Length)
                    $stream.Write($notFound, 0, $notFound.Length)
                }
                $stream.Flush()
            }
        }
        $client.Close()
    } catch {
        # ignore error and listen for next request
    }
}
