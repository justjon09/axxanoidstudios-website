<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CmsOption extends Model
{
    protected $table = 'cms_options';

    protected $fillable = [
        'option_key',
        'option_value',
    ];
}