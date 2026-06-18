using MediatR;
using Jobify.Domain.Entities;
using Jobify.Domain.Enums;
using Jobify.Application.Common.Interfaces;

namespace Jobify.Application.Features.Auth.Commands;

public class LoginCommandHandler : IRequestHandler<LoginCommand, LoginResponse>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IAuthService _authService;

    public LoginCommandHandler(IUnitOfWork unitOfWork, IAuthService authService)
    {
        _unitOfWork = unitOfWork;
        _authService = authService;
    }

    public async Task<LoginResponse> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        var users = await _unitOfWork.Users.FindAsync(u => u.Email == request.Email);
        var user = users.FirstOrDefault();

        if (user == null)
            throw new Exception("Invalid email or password");

        var isValid = await _authService.ValidatePasswordAsync(user, request.Password);
        if (!isValid)
            throw new Exception("Invalid email or password");

        var token = await _authService.GenerateJwtTokenAsync(user);

        return new LoginResponse
        {
            UserId = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            Token = token,
            AccountTypeName = user.AccountType.ToString() // منغير علامات
            // وهنا كمان
        };
    }
}