export class Word {
    text: string;
    progress: number;

    constructor(text: string) {
        this.text = text;
        this.progress = 0;
    }

    completed(requiredProgress: number): boolean {
        return this.progress >= requiredProgress;
    }

    increaseProgress(): void {
        this.progress += 1;
    }

    completionPercentage(requiredProgress: number): number {
        return this.progress / requiredProgress * 100;
    }
}
