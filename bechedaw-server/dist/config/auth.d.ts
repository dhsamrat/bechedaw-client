export declare const auth: import("better-auth").Auth<{
    appName: string;
    database: (options: import("better-auth").BetterAuthOptions) => import("better-auth").DBAdapter<import("better-auth").BetterAuthOptions>;
    secret: string;
    baseURL: string;
    emailAndPassword: {
        enabled: true;
        minPasswordLength: number;
        maxPasswordLength: number;
    };
    trustedOrigins: string[];
    user: {
        additionalFields: {
            role: {
                type: "string";
                required: false;
                defaultValue: string;
                input: false;
            };
        };
    };
}>;
