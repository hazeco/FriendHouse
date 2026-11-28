# Stage 1: Build & Publish ASP.NET Core (.NET 10.0)
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# คัดลอกไฟล์โปรเจกต์และดึงแพ็กเกจ NuGet
COPY Khetsophon_CSI402_8456.csproj ./
RUN dotnet restore Khetsophon_CSI402_8456.csproj

# คัดลอกซอร์สโค้ดทั้งหมดและ Publish โหมด Release
COPY . ./
RUN dotnet publish Khetsophon_CSI402_8456.csproj -c Release -o /app/publish /p:UseAppHost=false

# Stage 2: Runtime image ขนาดเล็กสำหรับ Render Free Tier (512 MB RAM)
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

# จำกัด Heap ของ .NET GC ไว้ที่ ~352 MB เพื่อกันไม่ให้เกินขีดจำกัด RAM 512 MB บน Render
ENV DOTNET_GCHeapHardLimit=0x16000000
ENV ASPNETCORE_ENVIRONMENT=Production

# คัดลอกไฟล์ที่ Publish แล้วจาก Stage 1
COPY --from=build /app/publish ./

# เปิดพอร์ตมาตรฐานและรันแอปโดยผูกพอร์ตตามตัวแปร PORT ของ Render
EXPOSE 10000
CMD ["sh", "-c", "dotnet Khetsophon_CSI402_8456.dll --urls http://0.0.0.0:${PORT:-10000}"]
