const sql = require('../config/mysql');

// mysql2 returns a ResultSetHeader for UPDATE/DELETE. Map it to the OkPacket keys the old
// `mysql` driver returned, so the update/delete responses keep the same shape.
const okPacket = (res) => ({
    fieldCount: res.fieldCount,
    affectedRows: res.affectedRows,
    insertId: res.insertId,
    serverStatus: res.serverStatus,
    warningCount: res.warningStatus,
    message: res.info,
    protocol41: true,
    changedRows: res.changedRows
});

const Article = function(Article) {
    this.title = Article.title;
    this.author = Article.author;
    this.content = Article.content;
    this.date = Article.date;
}

Article.create = (newArticle, result) => {
    sql.query('INSERT INTO article SET ?', newArticle, (err,res) => {
        if(err){
            result(err,null)
            return;
        }
        result(null,{id:res.insertId, ...newArticle})
    })
}

Article.getAll = (result) => {
    sql.query('SELECT * FROM article', (err,res) => {
        if(err){
            result(err,null);
            return;
        }
        result(null, {data:res})
    })
}

Article.getOne  = (id, result) => {
    sql.query(`SELECT * FROM article WHERE id = ?`, [id], (err,res) => {
        if(err){
            result(err,null);
            return;
        }
        result(null, {data:res})
    })
}

Article.updateById = (id,article, result ) => {
    sql.query(`UPDATE article SET title = ? ,  author = ? ,  content = ? ,  date = ?  WHERE id = ?`,
        [article.title,article.author,article.content,article.date,id], (err,res) => {
            if(err){
                result(err,null);
                return;
            }
            result(null,{data:okPacket(res)})
        })
}
Article.deleteById = (id, result ) => {
    sql.query(`DELETE FROM article WHERE id = ?`, [id], (err,res) => {
        if(err){
            result(err,null);
            return;
        }
        result(null,{data:okPacket(res)})
    })
}


module.exports = Article;