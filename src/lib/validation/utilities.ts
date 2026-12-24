export function getEmptyStringMessage(field: string) {
	return `${field} cannot be empty`;
}

export function getInvalidMessage(field: string) {
	return `${field} is invalid`;
}

export function getMaxExceededMessage(field: string, max: number) {
	return `${field} is too long (maximum of ${max} characters)`;
}

export function getMinExceededMessage(field: string, min: number) {
	return `${field} is too short (minimum of ${min} characters)`;
}
