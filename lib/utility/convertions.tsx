export const hoursBetweenEpoc = (start: Date|null, end: Date|null) => {
    // if there is no time inserted
    if (!start || !end) {
        return { hours: 0, minutes: 0 };
    }

    // Ensure the duration is not negative, return 0 if it is.
    if (start > end) {
        return { hours: 0, minutes: 0 };
    }

    // When subtracting two Date objects, the result is in milliseconds.
    const durationInMilliseconds = end.getTime() - start.getTime();

    // Convert the total duration to seconds.
    const totalSeconds = Math.floor(durationInMilliseconds / 1000);

    // 1 hour = 3600 seconds. Calculate the whole hours.
    const hours = Math.floor(totalSeconds / 3600);
    // Get the remaining seconds and convert them to minutes.
    const minutes = Math.floor((totalSeconds % 3600) / 60);

    return { hours, minutes };
}

export const getTimeBaseOnPercentage = (percentage: number, hours: number, minutes: number) => {
    // convert hours and minutes to pure minutes
    const totalMinutes = (hours * 60) + minutes; // (2 * 60) + 40 = 160 minute
    // convert percentage to decimal point
    const resultInMinutes = totalMinutes * (percentage/100); // 160 * 0.40 = 64

    const resultHours = Math.floor(resultInMinutes / 60); // 64 / 60 = 1
    const resultRemainingMinutes = Math.floor(resultInMinutes % 60); // 64 % 60 = 4
    return { hours: resultHours, minutes: resultRemainingMinutes };
}