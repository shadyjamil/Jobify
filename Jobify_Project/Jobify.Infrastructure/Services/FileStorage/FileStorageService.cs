using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Jobify.Application.Common.Interfaces;

namespace Jobify.Infrastructure.Services.FileStorage;

public class FileStorageService : IFileStorageService
{
    private readonly IWebHostEnvironment _environment;
    private readonly string _uploadsFolder;

    public FileStorageService(IWebHostEnvironment environment)
    {
        _environment = environment;
        _uploadsFolder = Path.Combine(_environment.WebRootPath ?? "wwwroot", "uploads");

        if (!Directory.Exists(_uploadsFolder))
            Directory.CreateDirectory(_uploadsFolder);
    }

    public async Task<string> SaveFileAsync(IFormFile file, string subFolder = "")
    {
        if (file == null || file.Length == 0)
            throw new ArgumentException("File is empty");

        // تحديد المسار الكامل
        var folder = Path.Combine(_uploadsFolder, subFolder);
        if (!Directory.Exists(folder))
            Directory.CreateDirectory(folder);

        // توليد اسم فريد للملف
        var fileName = $"{Guid.NewGuid()}_{file.FileName}";
        var filePath = Path.Combine(folder, fileName);

        // حفظ الملف
        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        // إرجاع المسار النسبي (للوصول عبر URL)
        return Path.Combine("uploads", subFolder, fileName).Replace("\\", "/");
    }

    public Task<bool> DeleteFileAsync(string filePath)
    {
        try
        {
            var fullPath = Path.Combine(_environment.WebRootPath ?? "wwwroot", filePath);
            if (File.Exists(fullPath))
            {
                File.Delete(fullPath);
                return Task.FromResult(true);
            }
            return Task.FromResult(false);
        }
        catch
        {
            return Task.FromResult(false);
        }
    }

    public async Task<byte[]> GetFileAsync(string filePath)
    {
        var fullPath = Path.Combine(_environment.WebRootPath ?? "wwwroot", filePath);
        if (!File.Exists(fullPath))
            throw new FileNotFoundException("File not found");

        return await File.ReadAllBytesAsync(fullPath);
    }
}