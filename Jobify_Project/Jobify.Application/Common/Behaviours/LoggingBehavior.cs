using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Jobify.Application.Common.Behaviours
{
    public class LoggingBehavior<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequest<TResponse>
    {
        private readonly ILogger<LoggingBehavior<TRequest, TResponse>> _logger;

        public LoggingBehavior(ILogger<LoggingBehavior<TRequest, TResponse>> logger)
        {
            _logger = logger;
        }

        public async Task<TResponse> Handle(
            TRequest request,
            RequestHandlerDelegate<TResponse> next,
            CancellationToken cancellationToken)
        {
            var requestName = typeof(TRequest).Name;

            _logger.LogInformation($"Jobify Request: {requestName} started at {DateTime.UtcNow}");

            try
            {
                var response = await next();

                _logger.LogInformation($"Jobify Request: {requestName} completed successfully at {DateTime.UtcNow}");

                return response;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Jobify Request: {requestName} failed at {DateTime.UtcNow}");
                throw;
            }
        }
    }
}
