const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

exports.main = async (event, context) => {
  try {
    // 获取用户信息
    const { OPENID } = cloud.getWXContext();
    
    // 查询用户的照片
    const result = await db.collection('photos')
      .where({
        userId: OPENID,
        status: 'active'
      })
      .orderBy('uploadTime', 'desc')
      .limit(50)
      .get();
    
    return {
      success: true,
      data: result.data
    };
  } catch (error) {
    console.error('获取照片失败:', error);
    return {
      success: false,
      error: error.message
    };
  }
};