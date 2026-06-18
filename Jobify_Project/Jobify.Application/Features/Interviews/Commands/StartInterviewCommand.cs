using MediatR;
using Jobify.Application.Features.Interviews.DTOs;

namespace Jobify.Application.Features.Interviews.Commands;

public record StartInterviewCommand : IRequest<InterviewDto>
{
    public int JobSeekerId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string JobTitle { get; set; } = string.Empty; // المسمى الوظيفي عشان يولد أسئلة مناسبة
    public int? CompanyId { get; set; } // اختياري لو المقابلة مع شركة معينة
}