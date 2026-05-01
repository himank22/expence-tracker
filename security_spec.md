# Security Specification for HisaabKitaab

## Data Invariants
1. A user can only read/edit their own profile.
2. A group can only be read/modified by its members.
3. Only the group leader can add/remove members or delete the group.
4. Expenses and payments must belong to a valid group.
5. A user can only create an expense if they are a member of the group.
6. A payment can only be marked as 'completed' by the receiver (`toId`) or an admin.
7. Amount fields must always be positive numbers.
8. `createdAt` and `updatedAt` must be server-side timestamps.

## The "Dirty Dozen" Payloads (Denial Tests)
1. Creating a user with a spoofed `uid`.
2. Creating a group as a non-leader (`leaderId != auth.uid`).
3. Adding a member to a group when you are not the leader.
4. Creating an expense in a group you don't belong to.
5. Modifying someone else's expense description.
6. Marking a payment as 'completed' when you are the sender (`fromId == auth.uid`), not the receiver.
7. Injecting 1MB junk string into `group.name`.
8. Setting `amount` to a negative number.
9. Changing the `groupId` of an existing expense (Immutability check).
10. Creating a payment between users who are not in the same group.
11. Reading the private phone number of a user who is not in any of your groups.
12. Deleting a group when you are just a member, not the leader.

## The Test Runner (Mock)
Testing will be performed via rule simulation. [Actual test file would be `firestore.rules.test.ts`]
