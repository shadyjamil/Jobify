using MediatR;
using Jobify.Domain.Entities;
using Jobify.Domain.Enums;
using Jobify.Application.Common.Interfaces;

namespace Jobify.Application.Features.Network.Commands;

public class SendConnectionRequestCommandHandler : IRequestHandler<SendConnectionRequestCommand, int>
{
    private readonly IUnitOfWork _unitOfWork;

    public SendConnectionRequestCommandHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<int> Handle(SendConnectionRequestCommand request, CancellationToken cancellationToken)
    {
        var existing = await _unitOfWork.Connections.FindAsync(c =>
            c.JobSeekerId == request.JobSeekerId &&
            c.ConnectedToId == request.ConnectedToId &&
            c.ConnectedToType == request.ConnectedToType);

        if (existing.Any())
            throw new Exception("Connection already exists");

        var connection = new Connection
        {
            JobSeekerId = request.JobSeekerId,
            ConnectedToId = request.ConnectedToId,
            ConnectedToType = request.ConnectedToType,
            Status = ConnectionStatus.Pending,
            CreatedAt = DateTime.UtcNow
        };

        await _unitOfWork.Connections.AddAsync(connection);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return connection.Id;
    }
}