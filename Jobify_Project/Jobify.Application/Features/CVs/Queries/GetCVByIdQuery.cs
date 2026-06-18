using MediatR;
using Jobify.Application.Features.CVs.DTOs; // ← ضيف ده

namespace Jobify.Application.Features.CVs.Queries;

public record GetCVByIdQuery : IRequest<CVDto?> // ← CVDto هنا
{
    public int CVId { get; set; }
    public int JobSeekerId { get; set; }
}