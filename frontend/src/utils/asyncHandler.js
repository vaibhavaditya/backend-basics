
const asyncHandler = (requestHandler) => {
    Promise.resolve(requestHandler)
}