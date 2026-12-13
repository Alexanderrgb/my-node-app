const UserService = require('../../src/services/userService');
const User = require('../../src/models/user');

jest.mock('../../src/models/user');

describe('UserService Unit Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('createUser creates a user when email is unique', async () => {
    User.findByEmail.mockResolvedValue(null);
    User.create.mockResolvedValue({
      _id: '123',
      name: 'Иван',
      email: 'ivan@example.com',
      group_name: 'ББМО-01-23',
    });

    const result = await UserService.createUser(
      { name: 'Иван', email: 'ivan@example.com', group_name: 'ББМО-01-23' },
      {}
    );

    expect(User.findByEmail).toHaveBeenCalledWith('ivan@example.com', {});
    expect(User.create).toHaveBeenCalled();
    expect(result.email).toBe('ivan@example.com');
  });

  test('createUser throws 409 when email already exists', async () => {
    User.findByEmail.mockResolvedValue({ _id: '123', email: 'ivan@example.com' });

    await expect(
      UserService.createUser(
        { name: 'Иван', email: 'ivan@example.com', group_name: 'ББМО-01-23' },
        {}
      )
    ).rejects.toMatchObject({ status: 409, message: 'Email already exists' });
  });

  test('getUserById throws 404 when user not found', async () => {
    User.findById.mockResolvedValue(null);

    await expect(UserService.getUserById('999', {})).rejects.toMatchObject({
      status: 404,
      message: 'User not found',
    });
  });

  test('exportUsers returns CSV string', async () => {
    User.findAll.mockResolvedValue({
      data: [
        {
          _id: '1',
          name: 'Иван',
          email: 'ivan@example.com',
          group_name: 'ББМО-01-23',
          age: 20,
          course: 2,
          role: 'user',
        },
      ],
    });

    const csv = await UserService.exportUsers('csv', {});
    expect(csv).toContain('_id,name,email,group_name,age,course,role');
    expect(csv).toContain('ivan@example.com');
  });
});
