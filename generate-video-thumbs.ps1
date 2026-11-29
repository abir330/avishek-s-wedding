# Script to extract HD thumbnails for all 5 wedding videos
Add-Type -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public class ShellThumbnail {
    [DllImport("shell32.dll", CharSet = CharSet.Unicode, PreserveSig = false)]
    public static extern void SHCreateItemFromParsingName(
        [In] string pszPath,
        [In] IntPtr pbc,
        [In, MarshalAs(UnmanagedType.LPStruct)] Guid riid,
        [Out, MarshalAs(UnmanagedType.Interface)] out IShellItem ppv
    );

    [ComImport]
    [Guid("43826d1e-e718-42ee-bc55-a1e261c37bfe")]
    [InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    public interface IShellItem {}

    [ComImport]
    [Guid("bcc18b79-ba16-442f-80c4-8a59c30c463b")]
    [InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    public interface IShellItemImageFactory {
        [PreserveSig]
        int GetImage(
            [In, MarshalAs(UnmanagedType.Struct)] SIZE size,
            [In] SIIGBF flags,
            [Out] out IntPtr phbm
        );
    }

    [StructLayout(LayoutKind.Sequential)]
    public struct SIZE {
        public int cx;
        public int cy;
        public SIZE(int cx, int cy) { this.cx = cx; this.cy = cy; }
    }

    [Flags]
    public enum SIIGBF {
        ResizeToFit = 0x00,
        BiggerSizeOk = 0x01,
        MemoryOnly = 0x02,
        IconOnly = 0x04,
        ThumbnailOnly = 0x08,
        InCacheOnly = 0x10
    }

    public static Bitmap GetThumbnail(string path, int width, int height) {
        Guid imageFactoryGuid = new Guid("bcc18b79-ba16-442f-80c4-8a59c30c463b");
        IShellItem item;
        SHCreateItemFromParsingName(path, IntPtr.Zero, imageFactoryGuid, out item);
        IShellItemImageFactory factory = (IShellItemImageFactory)item;
        IntPtr hBitmap;
        int hr = factory.GetImage(new SIZE(width, height), SIIGBF.BiggerSizeOk, out hBitmap);
        if (hr != 0 || hBitmap == IntPtr.Zero) return null;
        Bitmap bmp = Bitmap.FromHbitmap(hBitmap);
        DeleteObject(hBitmap);
        return bmp;
    }

    [DllImport("gdi32.dll")]
    public static extern bool DeleteObject(IntPtr hObject);
}
'@ -ReferencedAssemblies System.Drawing

$outputDir = "D:\Avishek wedding\thumbs\video"
if (-not (Test-Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir -Force | Out-Null
}

# Image codec and encoder parameters for 85% quality JPEG
$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$encoderParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]85)

$videos = @(
    @{ Id = "v1"; File = "part 11.mp4"; Name = "part 11.jpg" },
    @{ Id = "v2"; File = "part 22.mp4"; Name = "part 22.jpg" },
    @{ Id = "v3"; File = "part 33.mp4"; Name = "part 33.jpg" },
    @{ Id = "v4"; File = "part 44.mp4"; Name = "part 44.jpg" },
    @{ Id = "v5"; File = "part 55.mp4"; Name = "part 55.jpg" }
)

foreach ($item in $videos) {
    $videoPath = Join-Path "D:\Avishek wedding\video" $item.File
    $thumbPath = Join-Path $outputDir $item.Name
    
    Write-Host "Processing $($item.File)..."
    $bmp = [ShellThumbnail]::GetThumbnail($videoPath, 1280, 720)
    if ($bmp -ne $null) {
        $bmp.Save($thumbPath, $jpegCodec, $encoderParams)
        $sizeKB = [math]::Round((Get-Item $thumbPath).Length / 1KB, 2)
        Write-Host "Saved: $thumbPath ($($bmp.Width)x$($bmp.Height), $sizeKB KB)"
        $bmp.Dispose()
    } else {
        Write-Error "Failed to extract thumbnail for $($item.File)"
    }
}
Write-Host "Done!"
