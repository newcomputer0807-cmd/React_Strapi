/**
 * Student API controller with role-based access control.
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController(
    'api::student-a.student-a',
    ({ strapi }) => {

        const checkRole = async (
            ctx: any,
            allowedRoles: string[]
        ): Promise<boolean> => {
            const authenticatedUser = ctx.state.user;

            if (!authenticatedUser) {
                ctx.unauthorized('Authentication required.');
                return false;
            }

            const user = await strapi.db
                .query('plugin::users-permissions.user')
                .findOne({
                    where: { id: authenticatedUser.id },
                    populate: { role: true },
                });

            if (!user?.role || !allowedRoles.includes(user.role.name)) {
                ctx.forbidden('You do not have permission to perform this action.');
                return false;
            }

            return true;
        };

        return {
            async find(ctx) {
                if (!await checkRole(ctx, [
                    'Administrator',
                    'Editor',
                    'Viewer',
                ])) return;

                return super.find(ctx);
            },

            async findOne(ctx) {
                if (!await checkRole(ctx, [
                    'Administrator',
                    'Editor',
                    'Viewer',
                ])) return;

                return super.findOne(ctx);
            },

            async create(ctx) {
                if (!await checkRole(ctx, [
                    'Administrator',
                    'Editor',
                ])) return;

                return super.create(ctx);
            },

            async update(ctx) {
                if (!await checkRole(ctx, [
                    'Administrator',
                    'Editor',
                ])) return;

                return super.update(ctx);
            },

            async delete(ctx) {
                if (!await checkRole(ctx, [
                    'Administrator',
                ])) return;

                return super.delete(ctx);
            },
        };
    }
);