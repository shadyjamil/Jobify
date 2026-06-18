using MediatR;
using Jobify.Application.Features.Network.DTOs;

namespace Jobify.Application.Features.Network.Queries;

public record GetPendingRequestsQuery : IRequest<List<ConnectionRequestDto>>
{
    public int UserId { get; set; } // الطرف التاني اللي عاوز يشوف الطلبات المعلقة
    public string UserType { get; set; } = string.Empty; // "JobSeeker" or "Company"
}