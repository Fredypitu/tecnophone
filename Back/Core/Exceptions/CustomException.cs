using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Back.Core.Exceptions;

public class CustomException : Exception
{
    public string ErrorType { get; }

    public CustomException(string message, string errorType) : base(message)
    {
        ErrorType = errorType;
    }
}
