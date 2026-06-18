using Jobify.Application.Features.CVs.DTOs;

namespace Jobify.Application.Common.Interfaces;

public interface IPDFGeneratorService
{
    Task<byte[]> GenerateCVPDFAsync(CVDto cvData);
}