using MediatR;
using Jobify.Application.Features.CVs.DTOs;

namespace Jobify.Application.Features.CVs.Queries;

public record GetCVsByJobSeekerIdQuery : IRequest<List<CVDto>>
{
    public int JobSeekerId { get; set; }
}