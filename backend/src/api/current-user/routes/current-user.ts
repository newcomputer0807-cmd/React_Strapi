export default {
    routes: [
        {
            method: 'GET',
            path: '/current-user/me',
            handler: 'api::current-user.current-user.me',
            config: {
                auth: {},
            },
        },
    ],
};