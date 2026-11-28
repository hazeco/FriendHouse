// นำเข้าไลบรารีสำหรับจัดการสตรีมและไฟล์
using System.IO;
// นำเข้าไลบรารี Amazon S3 สำหรับเชื่อมต่อ Cloudflare R2
using Amazon.S3;
// นำเข้าไลบรารีโมเดลคำขอของ Amazon S3 สำหรับอัปโหลดไฟล์และตั้งค่า CORS
using Amazon.S3.Model;
// นำเข้าไลบรารีการรับรองตัวตนของ AWS สำหรับส่งคีย์เข้าถึง R2
using Amazon.Runtime;
// นำเข้าไลบรารี SixLabors.ImageSharp สำหรับอ่านและประมวลผลรูปภาพ
using SixLabors.ImageSharp;
// นำเข้าไลบรารีจัดการปรับขนาดรูปภาพของ ImageSharp
using SixLabors.ImageSharp.Processing;
// นำเข้าไลบรารีตัวเข้ารหัสไฟล์ WebP สำหรับบีบอัดรูปภาพ
using SixLabors.ImageSharp.Formats.Webp;

namespace Khetsophon_CSI402_8456.Library;

// คลาสตัวช่วยสำหรับบีบอัดรูปภาพเป็น WebP และอัปโหลดสื่อไปยัง Cloudflare R2
public static class R2MediaStorage
{
    // ฟังก์ชันตรวจสอบว่ามีการตั้งค่าข้อมูลเชื่อมต่อ Cloudflare R2 ครบถ้วนหรือไม่
    public static bool IsConfigured(IConfiguration config)
    {
        // อ่านค่า Endpoint ของ Cloudflare R2 จากการตั้งค่า
        var endpoint = config["R2:Endpoint"];
        // อ่านค่า Access Key ID ของ Cloudflare R2 จากการตั้งค่า
        var accessKey = config["R2:AccessKeyId"];
        // อ่านค่า Secret Access Key ของ Cloudflare R2 จากการตั้งค่า
        var secretKey = config["R2:SecretAccessKey"];
        // อ่านค่าชื่อ Bucket ของ Cloudflare R2 จากการตั้งค่า
        var bucket = config["R2:BucketName"];
        // อ่านค่า Public Base URL ของ Cloudflare R2 จากการตั้งค่า
        var publicUrl = config["R2:PublicBaseUrl"];
        // คืนค่าจริงเมื่อข้อมูลเชื่อมต่อ R2 ทุกช่องไม่เป็นค่าว่าง
        return !string.IsNullOrWhiteSpace(endpoint)
            // ตรวจสอบว่ามี Access Key ID
            && !string.IsNullOrWhiteSpace(accessKey)
            // ตรวจสอบว่ามี Secret Access Key
            && !string.IsNullOrWhiteSpace(secretKey)
            // ตรวจสอบว่ามีชื่อ Bucket
            && !string.IsNullOrWhiteSpace(bucket)
            // ตรวจสอบว่ามี Public URL สำหรับเรียกดูไฟล์
            && !string.IsNullOrWhiteSpace(publicUrl);
    }

    // ฟังก์ชันสร้างไคลเอนต์ AmazonS3 สำหรับเชื่อมต่อกับ Cloudflare R2
    private static AmazonS3Client CreateClient(IConfiguration config)
    {
        // อ่านค่า Endpoint ของ Cloudflare R2
        var endpoint = config["R2:Endpoint"]?.Trim() ?? string.Empty;
        // อ่านค่า Access Key ID ของ Cloudflare R2
        var accessKey = config["R2:AccessKeyId"]?.Trim() ?? string.Empty;
        // อ่านค่า Secret Access Key ของ Cloudflare R2
        var secretKey = config["R2:SecretAccessKey"]?.Trim() ?? string.Empty;
        // สร้างอ็อบเจกต์ข้อมูลยืนยันตัวตนสำหรับ S3 API
        var credentials = new BasicAWSCredentials(accessKey, secretKey);
        // กำหนดค่าการเชื่อมต่อให้ชี้ไปยัง ServiceURL ของ Cloudflare R2
        var s3Config = new AmazonS3Config
        {
            // กำหนด URL ปลายทางของ Cloudflare R2
            ServiceURL = endpoint,
            // เปิดใช้รูปแบบ Path Style เพื่อรองรับ S3 Endpoint ของ R2
            ForcePathStyle = true
        };
        // คืนค่าอินสแตนซ์ไคลเอนต์ S3 ที่พร้อมใช้งาน
        return new AmazonS3Client(credentials, s3Config);
    }

    // ฟังก์ชันบีบอัดรูปภาพจากสตรีมให้เป็นไฟล์ WebP พร้อมจำกัดความกว้างสูงสุด
    public static byte[] CompressToWebpBytes(Stream inputStream, int maxWidth = 1200, int quality = 80)
    {
        // รีเซ็ตตำแหน่งการอ่านสตรีมกลับไปจุดเริ่มต้นถ้าสตรีมรองรับการเลื่อนตำแหน่ง
        if (inputStream.CanSeek)
        {
            // เลื่อนตำแหน่งสตรีมไปที่ไบต์แรก
            inputStream.Position = 0;
        }
        // โหลดรูปภาพต้นฉบับเข้าสู่หน่วยความจำด้วย ImageSharp
        using var image = Image.Load(inputStream);
        // ตรวจสอบว่าความกว้างของรูปภาพเกินค่าสูงสุดที่กำหนดหรือไม่
        if (maxWidth > 0 && image.Width > maxWidth)
        {
            // ย่อขนาดรูปภาพตามสัดส่วนเดิมโดยให้ความกว้างไม่เกิน maxWidth
            image.Mutate(ctx => ctx.Resize(new ResizeOptions
            {
                // กำหนดขนาดเป้าหมายโดยปล่อยให้ความสูงคำนวณอัตโนมัติ
                Size = new Size(maxWidth, 0),
                // ใช้โหมดย่อขนาดแบบคงอัตราส่วนภาพเดิม
                Mode = ResizeMode.Max
            }));
        }
        // สร้างสตรีมในหน่วยความจำสำหรับรับผลลัพธ์ไฟล์ WebP
        using var outputStream = new MemoryStream();
        // กำหนดตัวเข้ารหัส WebP พร้อมระดับคุณภาพที่ต้องการ
        var encoder = new WebpEncoder
        {
            // กำหนดคุณภาพการบีบอัด (ค่าแนะนำ 80)
            Quality = quality
        };
        // บันทึกรูปภาพที่บีบอัดแล้วลงในสตรีมหน่วยความจำ
        image.Save(outputStream, encoder);
        // แปลงข้อมูลในสตรีมเป็นอาเรย์ไบต์เพื่อส่งต่อ
        return outputStream.ToArray();
    }

    // ฟังก์ชันอัปโหลดข้อมูลไบต์ไปยัง Cloudflare R2 และคืนค่าลิงก์สาธารณะ
    public static string UploadBytesToR2(IConfiguration config, byte[] data, string objectKey, string contentType)
    {
        // อ่านชื่อ Bucket ปลายทางจาก Config
        var bucket = config["R2:BucketName"]?.Trim() ?? string.Empty;
        // อ่าน Public Base URL และตัดเครื่องหมายทับท้ายออก
        var publicBaseUrl = (config["R2:PublicBaseUrl"]?.Trim() ?? string.Empty).TrimEnd('/');
        // ตัดเครื่องหมายทับหน้าออกจากชื่อคีย์วัตถุบน R2
        var cleanKey = objectKey.TrimStart('/');
        // สร้างไคลเอนต์เชื่อมต่อ Cloudflare R2
        using var client = CreateClient(config);
        // สร้างสตรีมข้อมูลจากอาเรย์ไบต์ที่ต้องการอัปโหลด
        using var stream = new MemoryStream(data);
        // สร้างคำขออัปโหลดไฟล์ไปยัง R2 ผ่าน S3 PutObjectRequest
        var request = new PutObjectRequest
        {
            // กำหนดชื่อ Bucket ปลายทาง
            BucketName = bucket,
            // กำหนดเส้นทางและชื่อไฟล์บน R2
            Key = cleanKey,
            // กำหนดสตรีมข้อมูลไฟล์ที่ต้องการส่งขึ้น R2
            InputStream = stream,
            // กำหนดชนิดไฟล์ (MIME Type) ให้เบราว์เซอร์อ่านได้ถูกต้อง
            ContentType = contentType,
            // ปิดการลงนาม Payload แบบ Chunked เพื่อความเข้ากันได้กับ Cloudflare R2
            DisablePayloadSigning = true,
            // ปิดการคำนวณ Checksum เริ่มต้นของ SDK ที่บางเวอร์ชันไม่รองรับบน R2
            DisableDefaultChecksumValidation = true
        };
        // สั่งอัปโหลดไฟล์ขึ้น R2 และรอจนเสร็จสมบูรณ์
        client.PutObjectAsync(request).GetAwaiter().GetResult();
        // คืนค่า URL สาธารณะเต็มรูปแบบสำหรับใช้งานบนหน้าเว็บ
        return $"{publicBaseUrl}/{cleanKey}";
    }
}
