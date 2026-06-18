using MediatR;
using Jobify.Application.Features.CVs.DTOs;

namespace Jobify.Application.Features.CVs.Queries;

public record GetUserCVsQuery : IRequest<List<CVDto>>
{
    public int UserId { get; set; }
}